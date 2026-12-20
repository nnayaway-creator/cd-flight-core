use cd_reward_pool::mock_erc20::{IMockERC20Dispatcher, IMockERC20DispatcherTrait};
use cd_reward_pool::reward_pool::{IRewardPoolDispatcher, IRewardPoolDispatcherTrait};
use snforge_std::{
    ContractClassTrait, DeclareResultTrait, declare, start_cheat_caller_address,
    stop_cheat_caller_address,
};
use starknet::ContractAddress;

fn owner() -> ContractAddress {
    'owner'.try_into().unwrap()
}
fn operator() -> ContractAddress {
    'operator'.try_into().unwrap()
}
fn funder() -> ContractAddress {
    'funder'.try_into().unwrap()
}
fn player() -> ContractAddress {
    'player'.try_into().unwrap()
}
fn stranger() -> ContractAddress {
    'stranger'.try_into().unwrap()
}

fn setup() -> (IRewardPoolDispatcher, IMockERC20Dispatcher, ContractAddress) {
    let token_class = declare("MockERC20").unwrap().contract_class();
    let (token_address, _) = token_class.deploy(@array![]).unwrap();

    let pool_class = declare("RewardPool").unwrap().contract_class();
    let mut calldata = array![];
    owner().serialize(ref calldata);
    operator().serialize(ref calldata);
    token_address.serialize(ref calldata);
    let (pool_address, _) = pool_class.deploy(@calldata).unwrap();

    let token = IMockERC20Dispatcher { contract_address: token_address };
    let pool = IRewardPoolDispatcher { contract_address: pool_address };
    token.mint(funder(), 10_000);
    (pool, token, pool_address)
}

fn fund_pool(pool: IRewardPoolDispatcher, pool_address: ContractAddress, amount: u256) {
    start_cheat_caller_address(pool_address, funder());
    pool.fund(amount);
    stop_cheat_caller_address(pool_address);
}

#[test]
fn fund_splits_70_30_and_holds_the_tokens() {
    let (pool, token, pool_address) = setup();
    fund_pool(pool, pool_address, 1000);
    assert(pool.user_pool() == 700, 'user pool should be 700');
    assert(pool.house_pool() == 300, 'house pool should be 300');
    assert(token.balance_of(pool_address) == 1000, 'pool holds 1000');
}

#[test]
fn operator_pays_a_player_from_the_user_pool() {
    let (pool, token, pool_address) = setup();
    fund_pool(pool, pool_address, 1000);
    start_cheat_caller_address(pool_address, operator());
    pool.payout(player(), 200, 'ref-1');
    stop_cheat_caller_address(pool_address);
    assert(token.balance_of(player()) == 200, 'player got 200');
    assert(pool.user_pool() == 500, 'user pool is 500');
    assert(pool.total_paid() == 200, 'total paid is 200');
    assert(pool.is_ref_used('ref-1'), 'ref is used');
}

#[test]
#[should_panic(expected: ('REF_ALREADY_PAID',))]
fn the_same_ref_cannot_be_paid_twice() {
    let (pool, _token, pool_address) = setup();
    fund_pool(pool, pool_address, 1000);
    start_cheat_caller_address(pool_address, operator());
    pool.payout(player(), 100, 'ref-1');
    pool.payout(player(), 100, 'ref-1');
}

#[test]
#[should_panic(expected: ('NOT_OPERATOR',))]
fn a_stranger_cannot_pay_out() {
    let (pool, _token, pool_address) = setup();
    fund_pool(pool, pool_address, 1000);
    start_cheat_caller_address(pool_address, stranger());
    pool.payout(player(), 100, 'ref-2');
}

#[test]
#[should_panic(expected: ('EXCEEDS_USER_POOL',))]
fn payout_cannot_exceed_the_user_pool() {
    let (pool, _token, pool_address) = setup();
    fund_pool(pool, pool_address, 1000);
    start_cheat_caller_address(pool_address, operator());
    pool.payout(player(), 701, 'ref-3');
}

#[test]
#[should_panic(expected: ('PAUSED',))]
fn paused_contract_blocks_payouts() {
    let (pool, _token, pool_address) = setup();
    fund_pool(pool, pool_address, 1000);
    start_cheat_caller_address(pool_address, owner());
    pool.set_paused(true);
    stop_cheat_caller_address(pool_address);
    start_cheat_caller_address(pool_address, operator());
    pool.payout(player(), 100, 'ref-4');
}

#[test]
fn owner_withdraws_only_from_the_house_pool() {
    let (pool, token, pool_address) = setup();
    fund_pool(pool, pool_address, 1000);
    start_cheat_caller_address(pool_address, owner());
    pool.withdraw_house(owner(), 300);
    stop_cheat_caller_address(pool_address);
    assert(token.balance_of(owner()) == 300, 'owner got 300');
    assert(pool.house_pool() == 0, 'house pool is empty');
    assert(pool.user_pool() == 700, 'user pool untouched');
}

#[test]
#[should_panic(expected: ('EXCEEDS_HOUSE_POOL',))]
fn house_withdrawal_cannot_touch_user_money() {
    let (pool, _token, pool_address) = setup();
    fund_pool(pool, pool_address, 1000);
    start_cheat_caller_address(pool_address, owner());
    pool.withdraw_house(owner(), 301);
}
