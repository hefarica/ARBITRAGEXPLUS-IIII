// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;
import "../libs/SafeTransferLib.sol";
interface IAaveV3Pool{function flashLoanSimple(address,address,uint256,bytes calldata,uint16) external;}
interface IAaveFlashReceiver{function executeOperation(address,uint256,uint256,address,bytes calldata) external returns(bool);}
contract AaveV3Adapter is IAaveFlashReceiver{
    using SafeTransferLib for address;
    address public immutable pool; address public immutable executor;
    constructor(address _pool,address _exec){pool=_pool;executor=_exec;}
    modifier onlyExec(){require(msg.sender==executor,"NOT_EXEC");_;}
    function initiateFlash(address asset,uint amount,bytes calldata params) external onlyExec { IAaveV3Pool(pool).flashLoanSimple(address(this),asset,amount,params,0); }
    function executeOperation(address asset,uint amount,uint premium,address initiator,bytes calldata params) external override returns(bool){
        require(msg.sender==pool,"ONLY_POOL"); (bool ok,)=executor.call(abi.encodeWithSignature("onFlashLoanCallback(address,uint256,uint256,bytes)",asset,amount,premium,params)); require(ok,"EXEC");
        asset.safeApprove(pool,amount+premium); return true;
    }
}