// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import { IERC20, IUniswapV2Pair, IUniswapV2Callee, IUniswapV3Pool, IAaveV3Pool, IAaveV3FlashBorrower, IBalancerVault, IKyberElasticPool, IDODO } from "./common/Interfaces.sol";

/**
 * @title Executor
 * @notice Minimal, auditable, param-driven execution for atomic opportunities.
 * - No addresses embedded. All venues/pools/routers are given per-call or set by off-chain config.
 * - Supports adapters via function selectors; this file includes common paths with "happy path".
 * - On-chain oracles are NOT used here; final price verification should be done off-chain, or via
 *   a light-weight guard pre-check (optional) before borrow.
 */
contract Executor is IUniswapV2Callee, IAaveV3FlashBorrower {
    address public owner;
    modifier onlyOwner() { require(msg.sender == owner, "not-owner"); _; }

    constructor() { owner = msg.sender; }

    // ---- Admin helpers ----
    function rescue(address token, address to) external onlyOwner {
        uint bal = IERC20(token).balanceOf(address(this));
        require(IERC20(token).transfer(to, bal), "transfer-fail");
    }

    // =====================================
    // Uniswap V2-style flash swap (pair callback)
    // =====================================
    struct UniV2FlashParams {
        address pair;
        address tokenBorrow;
        uint256 amount;       // amount of tokenBorrow to receive
        bytes   payload;      // opaque data your off-chain comp builds (swap path, repayments, etc.)
    }

    function startUniV2Flash(UniV2FlashParams calldata p) external onlyOwner {
        // Determine which output leg to request
        IUniswapV2Pair pair = IUniswapV2Pair(p.pair);
        (address t0, address t1) = (pair.token0(), pair.token1());
        require(p.tokenBorrow == t0 || p.tokenBorrow == t1, "not-in-pair");

        uint amount0Out = p.tokenBorrow == t0 ? p.amount : 0;
        uint amount1Out = p.tokenBorrow == t1 ? p.amount : 0;
        // data != empty triggers the callback
        pair.swap(amount0Out, amount1Out, address(this), abi.encode(p));
    }

    function uniswapV2Call(address /*sender*/, uint amount0, uint amount1, bytes calldata data) external override {
        UniV2FlashParams memory p = abi.decode(data, (UniV2FlashParams));
        // 1) You received tokens here. Execute your on-chain steps (swaps via router, etc.).
        // 2) Repay pair at end of sequence. Fees must be accounted off-chain.
        // This is a template — implement your specific swap calls here.
        // For safety, revert if profit < minProfit (encoded in p.payload by off-chain engine).

        // Example (pseudo):
        // _doSwaps(p.payload);
        // IERC20(p.tokenBorrow).transfer(msg.sender, amount0 + amount1 + fee);

        revert("IMPLEMENT_V2_CALLBACK");
    }

    // =====================================
    // Uniswap V3 flash (pool.flash)
    // =====================================
    struct UniV3FlashParams {
        address pool;
        uint256 amount0;
        uint256 amount1;
        bytes   payload;
    }

    function startUniV3Flash(UniV3FlashParams calldata p) external onlyOwner {
        IUniswapV3Pool(p.pool).flash(address(this), p.amount0, p.amount1, abi.encode(p));
    }

    // Uniswap V3 flash callback signature:
    // function uniswapV3FlashCallback(uint256 fee0, uint256 fee1, bytes calldata data) external
    function uniswapV3FlashCallback(uint256 fee0, uint256 fee1, bytes calldata data) external {
        UniV3FlashParams memory p = abi.decode(data, (UniV3FlashParams));
        // Execute your swaps, then repay fee0/fee1 to msg.sender
        // IERC20(token0).transfer(msg.sender, p.amount0 + fee0);
        // IERC20(token1).transfer(msg.sender, p.amount1 + fee1);
        revert("IMPLEMENT_V3_CALLBACK");
    }

    // =====================================
    // Aave V3 flashLoanSimple
    // =====================================
    struct AaveFlashParams {
        address pool;          // IAaveV3Pool
        address asset;
        uint256 amount;
        bytes   payload;
    }

    function startAaveV3Flash(AaveFlashParams calldata p) external onlyOwner {
        IAaveV3Pool(p.pool).flashLoanSimple(address(this), p.asset, p.amount, abi.encode(p), 0);
    }

    function executeOperation(address asset, uint256 amount, uint256 premium, address /*initiator*/, bytes calldata params) external override returns (bool) {
        AaveFlashParams memory p = abi.decode(params, (AaveFlashParams));
        // Perform your swaps, then repay (amount + premium) to msg.sender
        // IERC20(asset).approve(msg.sender, amount + premium);
        revert("IMPLEMENT_AAVE_CALLBACK");
    }

    // =====================================
    // Balancer Vault flashLoan
    // =====================================
    struct BalancerFlashParams {
        address vault;
        address[] tokens;
        uint256[] amounts;
        bytes payload;
    }

    function startBalancerFlash(BalancerFlashParams calldata p) external onlyOwner {
        IBalancerVault(p.vault).flashLoan(address(this), p.tokens, p.amounts, abi.encode(p));
    }

    // Balancer callback signature:
    // function receiveFlashLoan(address[] tokens, uint256[] amounts, uint256[] feeAmounts, bytes userData) external
    function receiveFlashLoan(address[] calldata /*tokens*/, uint256[] calldata /*amounts*/, uint256[] calldata /*fees*/, bytes calldata /*userData*/) external {
        // Execute your path then repay fees
        revert("IMPLEMENT_BALANCER_CALLBACK");
    }

    // =====================================
    // Kyber Elastic flash
    // =====================================
    struct KyberFlashParams {
        address pool;
        uint256 amount0;
        uint256 amount1;
        bytes payload;
    }
    function startKyberFlash(KyberFlashParams calldata p) external onlyOwner {
        IKyberElasticPool(p.pool).flash(address(this), p.amount0, p.amount1, abi.encode(p));
    }
    function kyberSwapCallback(uint256 /*fee0*/, uint256 /*fee1*/, bytes calldata /*data*/) external {
        revert("IMPLEMENT_KYBER_CALLBACK");
    }

    // =====================================
    // DODO V2
    // =====================================
    struct DODOFlashParams {
        address pool;
        uint256 baseAmount;
        uint256 quoteAmount;
        bytes payload;
    }
    function startDODOFlash(DODOFlashParams calldata p) external onlyOwner {
        IDODO(p.pool).flashLoan(p.baseAmount, p.quoteAmount, address(this), abi.encode(p));
    }

    // DODO will callback to DVM/DPP flash loan receiver interface; implement if needed.
}
