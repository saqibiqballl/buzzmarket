const Resources = require('../../Models/resource');
const {
    api: {
        posts: {
            pageSize
        },
    },
} = require('../../Util/config');
const {
    handleResourceRequest
} = require('../../Util/addResources.js');



// Converts an HTTP request body to a Mongoose filter
const bodyToFilter = (body) => {
    const {
        dates,
        topic,
        search,
    } = body || {};

    const filter = {};

    // search
    if (search) filter.$text = {
        $search: search
    };

    // dates
    const {
        from,
        to
    } = dates || {};
    if (from) {
        filter.authoredAt = {
            $gte: new Date(from)
        };
    }
    if (to) {
        filter.authoredAt = {
            ...filter.authoredAt,
            $lte: new Date(to),
        };
    }

    // topic
    if (topic) {
        filter.topics = topic;
    }

    return filter;
}

// Returns a page of resource posts using the given search query
exports.getPage = async (req, res) => {
    try {
        const {
            body,
            params
        } = req;
        if (typeof body !== 'object') {
            res.status(400).send();
            return;
        }

        const {
            page
        } = params;
        let pageNum = 0;
        try {
            pageNum = parseInt(page, 10);
        } catch (_) {
            res.status(400).send();
            return;
        }

        const {
            sortBy
        } = body;
        let sortParam;
        switch (sortBy) {
            case 'recent':
                sortParam = {
                    authoredAt: -1
                };
                break;
        }
        const filter = bodyToFilter(body);
        const filteredResources = await Resources.find(filter);
        const filteredResCount = filteredResources.length;
        const skipCount = pageNum * pageSize;
        const resources = await Resources
            .find(filter)
            .sort(sortParam)
            .skip(pageNum * pageSize)
            .limit(pageSize)
        const lastPage =
            resources.length === 0 || filteredResCount - (skipCount + resources.length) <= 0;
        res.status(200).send({
            resources,
            lastPage,
        });
    } catch (err) {
        debug(`${err}`);
        res.status(500).send();
    }
    res.status(500).send();
}
// Creates a new Resource
exports.createResource = async (req, res, next) => {

    try {
        if (typeof req.body !== 'object') {
            res.status(400).send();
        }
        req.body.orgId = req.body.userId;
        handleResourceRequest(req.body)
            .then((obj) => res.status(obj.status).send(obj.resource))
            .catch((err) => console.log(err));

    } catch (err) {
        next(err);
    }

}
// Deletes a resource given URL
exports.deleteResource = async (req, res) => {
    const {
        url
    } = req.body;
    if (typeof url !== 'string') {
        res.status(400).send();
        return;
    }
    try {
        const result = await Resources.deleteOne({
            url: url
        });

        if (result.deletedCount === 0) {
            res.status(404).send();
            return;
        }
        res.status(200).send(result);
    } catch (err) {
        debug(`${err}`);
        res.status(500).send();
    }
}

// Update a resource via replacement
exports.updateResource = async (req, res) => {
    const {
        url
    } = req.body;
    const {
        replacementResource
    } = req.replacementResource;
    if (typeof url !== 'string') {
        res.status(400).send();
        return;
    }
    try {
        const result = await CustomTag.replaceOne({
            url
        }, {
            replacementResource
        });
        if (result.modifiedCount === 0) {
            res.status(404).send();
            return;
        }
        res.status(200).send();
    } catch (err) {
        debug(`${err}`);
        res.status(500).send();
    }
}

// Get relevant resources for a given post ID
exports.getRelevantResources = async (req, res) => {
    const {
        body
    } = req;

    // This should be the ID 
    if (typeof body !== 'object') {
        res.status(400).send();
        return;
    }
    try {
        await Posts.find({
            _id: {
                "$in": body.id
            }
        });
    } catch (err) {
        res.status(404).send();
        return;
    }
    const allResources = await Resources.find({});
    const allResourcesCount = allResources.length;
    const randIndex = Math.floor(Math.random() * (allResourcesCount - 5));
    // REPLACE THIS WITH call
    const resources = await Resources.find({}).skip(randIndex).limit(5);
    const confidence = [Math.random(), Math.random(), Math.random(), Math.random(), Math.random];
    // Sort in ascending order, just temp confidences for the resources
    confidence.sort((a, b) => a - b);
    res.status(200).send({
        resources,
        confidence
    });
}