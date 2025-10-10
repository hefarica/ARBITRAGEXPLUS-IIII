// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;
interface IBalancerVault{function flashLoan(address,address[] calldata,uint256[] calldata,bytes calldata) external;}
contract BalancerAdapter{
    address public immutable vault; address public immutable executor;
    constructor(address _v,address _e){vault=_v;executor=_e;}
    modifier onlyExec(){require(msg.sender==executor,"NOT_EXEC");_;}
    function initiateFlash(address[] calldata tokens,uint[] calldata amts,bytes calldata data) external onlyExec { IBalancerVault(vault).flashLoan(address(this),tokens,amts,data); }
    function receiveFlashLoan(address[] calldata t,uint[] calldata a,uint[] calldata fee,bytes calldata d) external { require(msg.sender==vault,"ONLY_VAULT"); (bool ok,)=executor.call(abi.encodeWithSignature("onBalancerFlashCallback(address[],uint256[],uint256[],bytes)",t,a,fee,d)); require(ok,"EXEC"); }
}