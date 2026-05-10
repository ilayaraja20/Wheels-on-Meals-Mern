const Menu = require("../models/menuModel");

const addMenuItem = async (req, res) => {
  try {
    const { name, category, price, imageUrl, description } = req.body;
    const ownerId = req.user.id;
    if ( !name || !category || !price || !description) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const menuItem = await Menu.create({
      ownerId,
      name,
      category,
      price: Number(price),
      description,
      imageUrl : imageUrl?.trim() || ""
      
    });

    res.status(201).json(menuItem);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getMenuItems = async (req, res) => {
  try {
    const  ownerId  = req.user.id;

    const menuItems = await Menu.find({ ownerId }).sort({ createdAt: -1 });

    res.status(200).json(menuItems);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getPublicMenuItems = async (req, res) => {
  try {
    const { ownerId } = req.params;
    const menuItems = await Menu.find({ ownerId ,
      $or: [{isAvailable : true},{isAvailable : {$exists: false}}]
      }).sort({ createdAt: -1 });

    res.status(200).json(menuItems);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateMenuAvailability = async ( req,res) =>{
  try {
    const { menuId } = req.params;
    const { isAvailable } = req.body;
    const  ownerId = req.user.id;
  if(typeof isAvailable !== "boolean"){
    return res.status(400).json({message:"isAvailable must be true or false"});
  }
  const updatedItems = await Menu.findOneAndUpdate(
    {_id: menuId,ownerId},
    { isAvailable },
    { new: true}
  );
  if(!updatedItems){
    return res.status(404).json({message:"Menu item not found "});
  }
  res.status(200).json(updatedItems);
  }catch(error){
    res.status(500).json({message: error.message});
  }
}
const UpdatedMenuItem = async ( req , res) =>{
  try{
    const {menuId } = req.params;
    const ownerId = req.user.id;
    const { name,category,price,description,imageUrl} = req.body;
    if(!name|| !category || ! price || !description){
      return res.status(400).json({message:"All fields are required"});
    }
    const updatedItem = await Menu.findOneAndUpdate(
      {_id:menuId,ownerId},
      {
        name:name.trim(),
        category: category.trim(),
        price: Number(price),
        description: description.trim(),
        imageUrl : imageUrl?.trim() || ""
      },
      {new:true}
    );
    if(!updatedItem){
      return res.status(404).json({message:"Menu Item not found"});
    }
    res.status(200).json(updatedItem);
  }catch(error){
    res.status(500).json({message:error.message});
  }
};
module.exports = { addMenuItem, getMenuItems, getPublicMenuItems,updateMenuAvailability,UpdatedMenuItem};
