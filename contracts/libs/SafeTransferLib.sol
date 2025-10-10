// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;
library SafeTransferLib {
    function safeApprove(address t,address to,uint a) internal { (bool s,bytes memory d)=t.call(abi.encodeWithSignature("approve(address,uint256)",to,a)); require(s&&(d.length==0||abi.decode(d,(bool)),"APPROVE"); }
    function safeTransfer(address t,address to,uint a) internal { (bool s,bytes memory d)=t.call(abi.encodeWithSignature("transfer(address,uint256)",to,a)); require(s&&(d.length==0||abi.decode(d,(bool)),"TRANSFER"); }
    function safeTransferFrom(address t,address f,address to,uint a) internal { (bool s,bytes memory d)=t.call(abi.encodeWithSignature("transferFrom(address,address,uint256)",f,to,a)); require(s&&(d.length==0||abi.decode(d,(bool)),"XFERFROM"); }
}