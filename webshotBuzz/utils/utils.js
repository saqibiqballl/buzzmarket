const wait = async (pause) => {
    if (pause) {
        console.log(`⏳ Waiting ${pause}ms…`);
        await new Promise(resolve => setTimeout(resolve, pause));
    }
};

module.exports = {
    wait,
}