// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;
interface IPyth { function updatePriceFeeds(bytes[] calldata) external payable; function getPrice(bytes32 id) external view returns (int64,uint64,int32,uint256); }
library PythVerifier {
    function checkFreshPrice(address pyth, bytes32 id, bytes[] memory updates, uint256 maxStalenessMs, uint256 fee) internal returns (int256){
        IPyth(pyth).updatePriceFeeds{value:fee}(updates);
        (int64 px,,int32 expo,uint256 ts)=IPyth(pyth).getPrice(id);
        require(block.timestamp*1000 - ts <= maxStalenessMs, "PYTH_STALE");
        return int256(px); // escalar según convención interna
    }
}