import Project from "../models/Project.js";

/**
 * isOwner middleware
 * Ensures the requesting user is the owner of the resource.
 * Works for routes with :id param referencing a project.
 * Can also be used generically by passing a model.
 */
const isOwner = (Model = Project, ownerField = "owner") => {
    return async (req, res, next) => {
        try {
            const resource = await Model.findById(req.params.id);

            if (!resource) {
                return res.status(404).json({ message: "Resource not found" });
            }

            const ownerId = resource[ownerField]?.toString();

            if (ownerId !== req.user._id.toString()) {
                return res.status(403).json({
                    message: "Forbidden: You are not the owner of this resource",
                });
            }

            req.resource = resource;
            next();
        } catch (error) {
            return res.status(500).json({ message: "Server error" });
        }
    };
};

export default isOwner;
