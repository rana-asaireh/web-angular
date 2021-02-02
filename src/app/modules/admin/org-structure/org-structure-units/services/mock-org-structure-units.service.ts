import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { OrgStructureUnitsService } from './org-structure-units.service';
export class MockOrgStructureUnitsService extends OrgStructureUnitsService {
	unflatten(arr: any) {
		var tree = [],
			mappedArr = {},
			arrElem,
			mappedElem,
			tee = [];

		// First map the nodes of the array to an object -> create a hash table.
		for (var i = 0, len = arr.length; i < len; i++) {
			arrElem = arr[i];
			mappedArr[arrElem._id] = arrElem;
			mappedArr[arrElem._id]['top_unit'];
			mappedArr[arrElem._id]['levels'] = [];
		}

		for (var id in mappedArr) {
			if (mappedArr.hasOwnProperty(id)) {
				mappedElem = mappedArr[id];
				// If the element is not at the root level, add it to its parent array of children.
				i = 0;
				if (mappedElem.parent) {
					mappedArr[mappedElem['_id']]['top_unit'] = mappedArr[mappedElem['parent']];

					tree.push(mappedElem);
				}
				// If the element is at the root level, add it to first level elements array.
				else {
					tree.push(mappedElem);
				}
			}
		}
		for (let unit of tree) {
			let currentunit = unit;
			unit.levels.push(unit);
			while (currentunit.top_unit) {
				unit.levels.push(currentunit.top_unit);
				currentunit = currentunit.top_unit;
			}
			unit.levels = unit.levels.reverse();
			tee.push(unit);
		}
		tree = tee.reverse();

		return tree;
	}

	getOrgStructureUnits(): Observable<any> {
		return this.getData().pipe(
			map((response: any) => {
				const list = response.docs;
				const flat = this.unflatten(list);
				// console.log(this.unflatten(list))
				return flat;
			}),
		);
	}
	getData(): Observable<any> {
		return of({
			docs: [
				{
					hiring_managers: ['601683ac973bd600986c3cbe'],
					approvers: ['601683ac973bd600986c3cbe'],
					deleted: false,
					_id: '6016bb0758fd1000992a1882',
					name: 'CTO',
					level: '6016aad8ae7578003d8fb041',
					parent: null,
					created_by: '601683ac973bd600986c3cbe',
					createdAt: '2021-01-31T14:13:27.161Z',
					updatedAt: '2021-01-31T14:13:27.161Z',
					__v: 0,
				},
				{
					hiring_managers: ['601683ac973bd600986c3cbe'],
					approvers: ['601683ac973bd600986c3cbe'],
					deleted: false,
					_id: '6016bc9204b6a60135e0d1f6',
					name: 'CFO',
					level: '6016aad8ae7578003d8fb041',
					parent: null,
					created_by: '601683ac973bd600986c3cbe',
					createdAt: '2021-01-31T14:20:02.813Z',
					updatedAt: '2021-01-31T14:20:02.813Z',
					__v: 0,
				},
				{
					hiring_managers: ['601683ac973bd600986c3cbe'],
					approvers: ['601683ac973bd600986c3cbe'],
					deleted: false,
					_id: '6016c07d1aee7900066389ca',
					name: 'accountant',
					level: '6016aad8ae7578003d8fb042',
					parent: '6016bc9204b6a60135e0d1f6',
					created_by: '601683ac973bd600986c3cbe',
					createdAt: '2021-01-31T14:13:27.161Z',
					updatedAt: '2021-01-31T14:13:27.161Z',
					__v: 0,
				},
				// {
				// 	hiring_managers: ['601683ac973bd600986c3cbe'],
				// 	approvers: ['601683ac973bd600986c3cbe'],
				// 	deleted: false,
				// 	_id: '6016c07d1aee7900066389caf',
				// 	name: 'dealer',
				// 	level: '6016aad8ae7578003d8fb043',
				// 	parent: '6016c07d1aee7900066389ca',
				// 	created_by: '601683ac973bd600986c3cbe',
				// 	createdAt: '2021-01-31T14:13:27.161Z',
				// 	updatedAt: '2021-01-31T14:13:27.161Z',
				// 	__v: 0,
				// },
			],
			totalDocs: 3,
			limit: 10,
			totalPages: 1,
			page: 1,
			pagingCounter: 1,
			hasPrevPage: false,
			hasNextPage: false,
			prevPage: null,
			nextPage: null,
		});
	}
}
