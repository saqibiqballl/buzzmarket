const stringToArray = (inputString) => {
  // Use the split method to split the input string at commas
  var array = inputString.split(",");
  // Remove any leading or trailing whitespace from each element
  array = array.map(function (item) {
    return item.trim();
  });
  return array;
};

const modifyArray = (andKeywords, orKeywords, notKeywords) => {

  let array1 = [...andKeywords];
  let array2 = [...orKeywords];
  var query = "(";
  andKeywords?.map((val, index) => {
    if (index < andKeywords.length - 1) {
      query += val + " ";
    } else {
      query += val;
    }

  });
  query += " ) ( "
  //Assigning OR Keywords
  orKeywords?.map((val, index) => {
    if (index < orKeywords.length - 1) {
      query += val + " OR ";
    } else {
      query += val;
    }

  });
  query += " ) -( "
  //Assigning NOT Keywords
  notKeywords?.map((val, index) => {
    if (index < notKeywords.length - 1) {
      query += val + " ";
    } else {
      query += val;
    }

  });
  query += " )";
  // Merging arrays
  let mergedArray = array1.concat(array2);
  var array = mergedArray.map(function (item) {
    return item.trim();
  });
  return { array, query };
};

exports.initializeSettings = async (project, date) => {
  try {
    const { array, query } = modifyArray(project.andKeywords, project.orKeywords, project.notKeywords);
    return { iterations: project.iterations, fetchsettingid: project?._id, query };
  } catch (e) {
    console.error("Error initializing settings:", e);
    return { error: e.message };
  }
};


