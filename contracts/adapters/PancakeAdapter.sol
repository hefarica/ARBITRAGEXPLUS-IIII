// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;
import "./UniswapV2Adapter.sol";
contract PancakeAdapter is UniswapV2Adapter { constructor(address p,address e) UniswapV2Adapter(p,e) {} }