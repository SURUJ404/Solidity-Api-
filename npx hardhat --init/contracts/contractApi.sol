pragma solidity ^0.8.0;

contract contractApi {
    struct Product {
        uint256 id;
        string name;
        uint256 price;
        uint256 quantity;
        bool exists;
    }

    address public owner;
    uint256 public nextId = 1;
    mapping(uint256 => Product) private products;
    uint256[] private productIds;

    event ProductCreated(uint256 indexed id, string name, uint256 price, uint256 quantity);
    event ProductUpdated(uint256 indexed id, string name, uint256 price, uint256 quantity);
    event ProductDeleted(uint256 indexed id);

    constructor() {
        owner = msg.sender;
    }

    modifier onlyOwner() {
        require(msg.sender == owner, "Not owner");
        _;
    }

    function createProduct(string memory _name, uint256 _price, uint256 _quantity) public returns (uint256) {
        uint256 id = nextId++;
        products[id] = Product(id, _name, _price, _quantity, true);
        productIds.push(id);
        emit ProductCreated(id, _name, _price, _quantity);
        return id;
    }

    function getProduct(uint256 _id) public view returns (string memory, uint256, uint256) {
        require(products[_id].exists, "Product not found");
        Product memory p = products[_id];
        return (p.name, p.price, p.quantity);
    }

    function getAllProducts() public view returns (Product[] memory) {
        Product[] memory list = new Product[](productIds.length);
        for (uint i = 0; i < productIds.length; i++) {
            list[i] = products[productIds[i]];
        }
        return list;
    }

    function updateProduct(uint256 _id, string memory _name, uint256 _price, uint256 _quantity) public onlyOwner {
        require(products[_id].exists, "Product not found");
        products[_id].name = _name;
        products[_id].price = _price;
        products[_id].quantity = _quantity;
        emit ProductUpdated(_id, _name, _price, _quantity);
    }

    function deleteProduct(uint256 _id) public onlyOwner {
        require(products[_id].exists, "Product not found");
        delete products[_id];
        // remove id from productIds array
        for (uint i = 0; i < productIds.length; i++) {
            if (productIds[i] == _id) {
                productIds[i] = productIds[productIds.length - 1];
                productIds.pop();
                break;
            }
        }
        emit ProductDeleted(_id);
    }
}