// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;
import "./libs/PythVerifier.sol";
contract Executor{
    address public owner; address public pyth; bytes32 public priceId; uint256 public maxStale;
    address public aaveAdapter; address public uniV3Adapter; address public uniV2Adapter; address public balAdapter;
    modifier onlyOwner(){require(msg.sender==owner,"OWNER");_;}
    constructor(address _pyth,bytes32 _id,uint256 _ms){owner=msg.sender;pyth=_pyth;priceId=_id;maxStale=_ms;}
    function setAdapters(address aave,address v3,address v2,address bal) external onlyOwner { aaveAdapter=aave; uniV3Adapter=v3; uniV2Adapter=v2; balAdapter=bal; }
    function execute(bytes[] calldata updates,uint256 fee,uint8 adapter,bytes calldata callData) external payable onlyOwner {
        PythVerifier.checkFreshPrice(pyth,priceId,updates,maxStale,fee);
        if(adapter==0){ (bool ok,)=aaveAdapter.call(abi.encodeWithSignature("initiateFlash(address,uint256,bytes)",address(0),uint256(0),callData)); require(ok,"AAVE"); }
        else if(adapter==1){ (bool ok,)=uniV3Adapter.call(abi.encodeWithSignature("initiateFlash(uint256,uint256,bytes)",uint256(0),uint256(0),callData)); require(ok,"V3"); }
        else if(adapter==2){ (bool ok,)=uniV2Adapter.call(abi.encodeWithSignature("initiateFlash(uint256,uint256,bytes)",uint256(0),uint256(0),callData)); require(ok,"V2"); }
        else if(adapter==3){ (bool ok,)=balAdapter.call(abi.encodeWithSignature("initiateFlash(address[],uint256[],bytes)",new address[](0),new uint256[](0),callData)); require(ok,"BAL"); }
        else revert("ADAPTER");
    }
}