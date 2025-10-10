// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;
interface IDODO{function flashLoan(uint,uint,address,bytes calldata) external;}
contract DODOAdapter{
    address public immutable pool; address public immutable executor;
    constructor(address _p,address _e){pool=_p;executor=_e;}
    modifier onlyExec(){require(msg.sender==executor,"NOT_EXEC");_;}
    function initiateFlash(uint baseAmt,uint quoteAmt,bytes calldata data) external onlyExec { IDODO(pool).flashLoan(baseAmt,quoteAmt,address(this),data); }
    function DODOFlashLoanCall(address sender,uint baseAmt,uint quoteAmt,bytes calldata data) external { require(sender==address(this),"SENDER"); (bool ok,)=executor.call(abi.encodeWithSignature("onDODOFlashCallback(uint256,uint256,bytes)",baseAmt,quoteAmt,data)); require(ok,"EXEC"); }
}