// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;
interface IUniswapV2Pair{function swap(uint,uint,address,bytes calldata) external;}
contract UniswapV2Adapter{
    address public immutable pair; address public immutable executor;
    constructor(address _pair,address _exec){pair=_pair;executor=_exec;}
    modifier onlyExec(){require(msg.sender==executor,"NOT_EXEC");_;}
    function initiateFlash(uint a0,uint a1,bytes calldata data) external onlyExec { IUniswapV2Pair(pair).swap(a0,a1,address(this),data); }
    function pairCallback(address sender,uint a0,uint a1,bytes calldata data) external { require(sender==address(this),"SENDER"); (bool ok,)=executor.call(abi.encodeWithSignature("onV2FlashCallback(uint256,uint256,bytes)",a0,a1,data)); require(ok,"EXEC"); }
}