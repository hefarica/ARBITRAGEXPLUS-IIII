// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;
interface IKyberElasticPoolLike{function flash(address,uint,uint,bytes calldata) external;}
contract KyberElasticAdapter{
    address public immutable pool; address public immutable executor;
    constructor(address _p,address _e){pool=_p;executor=_e;}
    modifier onlyExec(){require(msg.sender==executor,"NOT_EXEC");_;}
    function initiateFlash(uint a0,uint a1,bytes calldata data) external onlyExec { IKyberElasticPoolLike(pool).flash(address(this),a0,a1,data); }
}