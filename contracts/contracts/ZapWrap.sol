// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;
contract ZapWrap {
    string public constant name = "ZapWrap Wrapped ETH";
    string public constant symbol = "wETH";
    uint8  public constant decimals = 18;
    uint256 public totalSupply;
    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;
    event Deposit(address indexed dst, uint256 wad);
    event Withdrawal(address indexed src, uint256 wad);
    function deposit() external payable { balanceOf[msg.sender] += msg.value; totalSupply += msg.value; emit Deposit(msg.sender, msg.value); }
    receive() external payable { balanceOf[msg.sender] += msg.value; totalSupply += msg.value; emit Deposit(msg.sender, msg.value); }
    function withdraw(uint256 wad) external {
        require(balanceOf[msg.sender] >= wad, "insufficient");
        balanceOf[msg.sender] -= wad; totalSupply -= wad;
        payable(msg.sender).transfer(wad); emit Withdrawal(msg.sender, wad);
    }
    function transfer(address to, uint256 wad) external returns (bool) { balanceOf[msg.sender] -= wad; balanceOf[to] += wad; return true; }
    function approve(address spender, uint256 wad) external returns (bool) { allowance[msg.sender][spender] = wad; return true; }
    function transferFrom(address from, address to, uint256 wad) external returns (bool) {
        allowance[from][msg.sender] -= wad; balanceOf[from] -= wad; balanceOf[to] += wad; return true;
    }
}