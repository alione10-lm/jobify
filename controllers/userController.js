import { StatusCodes } from "http-status-codes";
import User from "../models/UserModel.js";
import Job from "../models/JobModel.js";
import cloudinary from "cloudinary";
import { promises as fs } from "fs";

export const getCurrentUser = async (req, res) => {
  const user = await User.findById(req.user.userId);
  const userWithoutPassword = user.toJSON();
  res.status(StatusCodes.OK).json({ user: userWithoutPassword });
};
export const getApplicationStats = async (req, res) => {
  const users = await User.countDocuments();
  const jobs = await Job.countDocuments();

  res.status(StatusCodes.OK).json({ users, jobs });
};

export const updateUser = async (req, res) => {
  const newUser = { ...req.body };
  delete newUser.password;

  if (req.file) {
    // we are trying to upload the new image that comes from req.file.path ;
    const response = await cloudinary.v2.uploader.upload(req.file.path);

    // we are trying to remove it from public folder
    await fs.unlink(req.file.path);

    // we are trying to store the avatar image url and id using the new ones wich come from the cloudinary database and store in the newUser object wich we are going to send in the response

    newUser.avatar = response.secure_url;
    newUser.avatarPublicId = response.public_id;
  }

  const user = await User.findByIdAndUpdate(req.user.userId, newUser);

  // here we are checking if the user has already an image  , if this is true we should remove the id of the old one
  if (req.file && user.avatarPublicId) {
    await cloudinary.v2.uploader.destroy(user.avatarPublicId);
  }

  res.status(StatusCodes.OK).json({ msg: "update user !" });
};
