#include <eosio/asset.hpp>
#include <eosio/crypto.hpp>
#include <eosio/eosio.hpp>
#include <eosio/singleton.hpp>
#include <eosio/system.hpp>
#include <string>

using namespace eosio;

/**
 * Educational transfer-memo action router for WAX / Antelope.
 *
 * Teaches:
 * - Strict get_first_receiver() verification in [[eosio::on_notify("*::transfer")]]
 * - Deterministic ASCII grammar parsing: <action> or <action>:<payload>
 * - Rejecting NUL bytes, oversized memos (>256 bytes), unknown actions, and bad payload chars
 * - One-shot anti-replay key registry for keyed claim:<key> memos using eosio::sha256
 * - RAM cleanup via clearroute()
 *
 * Educational example — not deployed on mainnet and not audited.
 */
CONTRACT px_memo_router : public contract {
public:
    using contract::contract;

    static constexpr size_t MAX_MEMO_BYTES = 256;
    static constexpr size_t MAX_PAYLOAD_CHARS = 64;

    struct [[eosio::table]] router_config {
        name token_contract;
        symbol token_symbol;
        uint64_t next_id = 1;
        bool paused = false;
    };

    struct [[eosio::table]] route_row {
        uint64_t id = 0;
        name sender;
        std::string action_tag;
        std::string payload;
        asset quantity;
        uint32_t received_at = 0;

        uint64_t primary_key() const { return id; }
    };

    struct [[eosio::table]] used_key_row {
        uint64_t id = 0;
        checksum256 key_hash{};
        name claimer;

        uint64_t primary_key() const { return id; }
        checksum256 by_hash() const { return key_hash; }
    };

    using config_singleton = singleton<"config"_n, router_config>;
    using routes_table = multi_index<"routes"_n, route_row>;
    using used_keys_table = multi_index<
        "usedkeys"_n,
        used_key_row,
        indexed_by<"byhash"_n, const_mem_fun<used_key_row, checksum256, &used_key_row::by_hash>>
    >;

    [[eosio::action]]
    void configure(const name& token_contract, const symbol& token_symbol, bool paused) {
        require_auth(get_self());
        check(is_account(token_contract), "token contract does not exist");
        check(token_symbol.is_valid(), "invalid token symbol");

        config_singleton cs(get_self(), get_self().value);
        auto cfg = cs.exists() ? cs.get() : router_config{};
        cfg.token_contract = token_contract;
        cfg.token_symbol = token_symbol;
        cfg.paused = paused;
        cs.set(cfg, get_self());
    }

    [[eosio::on_notify("*::transfer")]]
    void on_transfer(const name& from, const name& to, const asset& quantity, const std::string& memo) {
        if (from == get_self() || to != get_self()) return;

        config_singleton cs(get_self(), get_self().value);
        check(cs.exists(), "router not configured");
        auto cfg = cs.get();

        // Critical anti-spoofing check: verify the token contract that emitted this notification.
        check(get_first_receiver() == cfg.token_contract, "unexpected token contract");
        check(!cfg.paused, "router is paused");
        check(quantity.symbol == cfg.token_symbol, "symbol mismatch");
        check(quantity.amount > 0, "transfer amount must be positive");

        check(!memo.empty(), "empty memo");
        check(memo.size() <= MAX_MEMO_BYTES, "memo exceeds 256 bytes");
        check(memo.find('\0') == std::string::npos, "memo contains NUL byte");

        const size_t colon = memo.find(':');
        const std::string action_tag = colon == std::string::npos ? memo : memo.substr(0, colon);
        const std::string payload = colon == std::string::npos ? std::string{} : memo.substr(colon + 1);

        check(is_known_action(action_tag), "unknown memo action");
        if (colon != std::string::npos) {
            check(!payload.empty() && payload.size() <= MAX_PAYLOAD_CHARS, "invalid payload length");
            check(is_valid_payload(payload), "invalid payload characters");
        }

        // One-shot anti-replay for keyed claim:<key> memos.
        if (action_tag == "claim" && !payload.empty()) {
            const checksum256 h = sha256(payload.data(), static_cast<uint32_t>(payload.size()));
            used_keys_table keys(get_self(), get_self().value);
            auto idx = keys.get_index<"byhash"_n>();
            check(idx.find(h) == idx.end(), "claim key already used");
            keys.emplace(get_self(), [&](auto& k) {
                k.id = keys.available_primary_key();
                k.key_hash = h;
                k.claimer = from;
            });
        }

        routes_table routes(get_self(), get_self().value);
        const uint64_t route_id = cfg.next_id++;
        cs.set(cfg, get_self());

        routes.emplace(get_self(), [&](auto& r) {
            r.id = route_id;
            r.sender = from;
            r.action_tag = action_tag;
            r.payload = payload;
            r.quantity = quantity;
            r.received_at = current_time_point().sec_since_epoch();
        });
    }

    [[eosio::action]]
    void clearroute(uint64_t id) {
        require_auth(get_self());
        routes_table routes(get_self(), get_self().value);
        auto it = routes.find(id);
        check(it != routes.end(), "route not found");
        routes.erase(it);
    }

private:
    static bool is_known_action(const std::string& a) {
        return a == "blend" || a == "stake" || a == "unstake" || a == "claim" || a == "vote";
    }

    static bool is_valid_payload(const std::string& p) {
        for (char c : p) {
            const bool ok =
                (c >= 'a' && c <= 'z') ||
                (c >= '0' && c <= '9') ||
                c == '.' || c == '_' || c == '-';
            if (!ok) return false;
        }
        return true;
    }
};
