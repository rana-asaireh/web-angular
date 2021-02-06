export function treeParser(array: any): any[] {
	// parsed tree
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
	});
	Object.keys(mappedArray).map((id: any) => {
		if (mappedArray.hasOwnProperty(id)) {
			mappedElement = mappedArray[id];
			// If the element is not at the root level, add it to its parent array of children.
			if (mappedElement.parent) {
				mappedArray[mappedElement._id].top_unit = mappedArray[mappedElement.parent];
				tree.push(mappedElement);
			}
			// If the element is at the root level, add it to first level elements array.
			else {
				tree.push(mappedElement);
			}
		}
	});
	// set the unit and its parents as levels units
	tree.map((unit: any) => {
		let currentUnit = unit;
		unit.levels.push(unit);
		while (currentUnit.top_unit) {
			unit.levels.push(currentUnit.top_unit);
			currentUnit = currentUnit.top_unit;
		}
		unit.levels = unit.levels.reverse();
		orderedTree.push(unit);
	});
	tree = orderedTree.reverse();
	return tree;
}
