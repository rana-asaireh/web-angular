export function treeParser(array: any, topToBottom = false): any[] {
	let tree: any[] = [];
	// object array of mapped elements, [unitId: Unit] instead of [index: Unit]
	const mappedArray = {};
	// array of unit objects that contain the whole parents cascade
	const orderedTree: any[] = [];
	// unit element fetched by its unit id
	let mappedElement;
	// First map the nodes of the array to an object -> create a hash table.
	array.map((item: any) => {
		mappedArray[item._id] = item;
		mappedArray[item._id].levels = [];
		mappedArray[item._id].children = [];
	});
	Object.keys(mappedArray).map((id: any) => {
		if (mappedArray.hasOwnProperty(id)) {
			mappedElement = mappedArray[id];
			// If the element is not at the root level, add it to its parent array of children.
			if (mappedElement.parent) {
				if (!topToBottom) {
					mappedArray[mappedElement._id].top_unit = mappedArray[mappedElement.parent];
					tree.push(mappedElement);
				} else {
					mappedArray[mappedElement.parent].children.push(mappedArray[mappedElement._id]);
				}
			}
			// If the element is at the root level, add it to first level elements array.
			else {
				tree.push(mappedElement);
			}
		}
	});
	if (!topToBottom) {
		tree.map((unit: any) => {
			let currentUnit = unit;
			unit.levels.push(unit);
			while (currentUnit.top_unit) {
				if (currentUnit.top_unit.parent === currentUnit._id || currentUnit.parent === currentUnit._id) {
					return;
				}
				unit.levels.push(currentUnit.top_unit);
				currentUnit = currentUnit.top_unit;
			}
			unit.levels = unit.levels.reverse();
			orderedTree.push(unit);
		});

		tree = orderedTree.reverse();
	}
	// set the unit and its parents as levels units

	return tree;
}
