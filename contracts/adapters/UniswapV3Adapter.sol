// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;
interface IUniswapV3Pool{function flash(address,uint,uint,bytes calldata) external;}
contract UniswapV3Adapter{
    address public immutable pool; address public immutable executor;
    constructor(address _pool,address _exec){pool=_pool;executor=_exec;}
    modifier onlyExec(){require(msg.sender==executor,"NOT_EXEC");_;}
    function initiateFlash(uint a0,uint a1,bytes calldata data) external onlyExec { IUniswapV3Pool(pool).flash(address(this),a0,a1,data); }
    // callback se define en executor como hook via low-level (pool valida msg.sender)
}