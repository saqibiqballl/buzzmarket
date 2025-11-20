const SourceModel = require("../Models/Sources");

// Format source consistently
function standardizeSourceFormat(source) {
    const normalizeArray = val => Array.isArray(val) ? val : val ? [val] : [];
    return {
        _id: source._id,
        domain_name: source.domain_name,
        label: source.label,
        category: normalizeArray(source.category),
        sub_categories: normalizeArray(source.sub_categories),
        primary_language: source.primary_language,
        pub_country: source.pub_country,
        pub_state: normalizeArray(source.pub_state),
        media_type: normalizeArray(source.media_type),
        url: normalizeArray(source.url).filter(u => u && u.trim()),
        logo: source.logo || null,
        total_post: source.total_post || 0,
        total_post_last_week: source.total_post_last_week || 0
    };
}

// Merge multiple sources with the same domain_name
async function mergeSources(sources) {
    const merged = sources.reduce((acc, curr) => {
        const src = standardizeSourceFormat(curr);
        return {
            ...acc,
            _id: src._id,
            label: src.label || acc.label,
            domain_name: src.domain_name || acc.domain_name,
            category: Array.from(new Set([...acc.category, ...src.category])),
            sub_categories: Array.from(new Set([...acc.sub_categories, ...src.sub_categories])),
            pub_country: (src.pub_country || acc.pub_country) ?? "",
            pub_state: Array.from(new Set([...acc.pub_state, ...src.pub_state])),
            primary_language: (src.primary_language || acc.primary_language) ?? "",
            media_type: Array.from(new Set([...acc.media_type, ...src.media_type])),
            url: Array.from(new Set([...acc.url, ...src.url])),
            logo: src.logo || acc.logo,
            total_post: Math.max(acc.total_post, src.total_post),
            total_post_last_week: Math.max(acc.total_post_last_week, src.total_post_last_week)
        };
    }, {
        category: [],
        sub_categories: [],
        pub_state: [],
        media_type: [],
        url: [],
        total_post: 0,
        total_post_last_week: 0
    });


    const updated = await SourceModel.findOneAndUpdate(
        { _id: merged._id },
        merged,
        { new: true }
    );

    const sourceIds = sources
        .map(s => s._id)
        .filter(id => id.toString() !== merged._id.toString());

    await SourceModel.deleteMany({ _id: { $in: sourceIds } });

    console.log(`Merged ${sources.length} documents for ${merged.domain_name}. _id: ${updated._id}`);
}

// Main job function
async function mergeSourcesWithSameId() {
    try {
        // Clean up bad data
        const deleted = await SourceModel.deleteMany({
            $or: [
                { url: { $exists: false } },
                { url: null },
                { url: '' },
                { url: { $size: 0 } }
            ]
        });
        console.log(`Deleted ${deleted.deletedCount} invalid documents`);

        // Fetch all sources and group them by domain_name
        const allSources = await SourceModel.find({});
        const domainMap = new Map();

        for (const source of allSources) {
            const domain = source.domain_name;
            if (!domain) continue;
            if (!domainMap.has(domain)) domainMap.set(domain, []);
            domainMap.get(domain).push(source);
        }

        console.log(`Processing ${domainMap.size} unique domain_names`);

        // Merge sources grouped by domain
        for (const [domain, sources] of domainMap) {
            if (sources.length > 1) {
                await mergeSources(sources);
            } else {
                // Standardize if only one
                const standardized = standardizeSourceFormat(sources[0]);
                await SourceModel.findByIdAndUpdate(sources[0]._id, standardized, { new: true });
            }
        }

        console.log('Source merging completed successfully');
    } catch (error) {
        console.error('Error during merging process:', error);
        throw error;
    }
}

module.exports = {
    mergeSourcesWithSameId
};
