import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { apiPaths } from 'src/app/shared/api-paths';
import { Unit } from 'src/app/shared/models/org-structure';

@Injectable({
	providedIn: 'root',
})
export class OrgStructureUnitsService {
	unflatten(arr: any): any[] {
		const tree = [];
		const mappedArr = {};
		const orderedTree = [];
		let arrElem;
		let mappedElem;

		// First map the nodes of the array to an object -> create a hash table.
		for (let i = 0, len = arr.length; i < len; i++) {
			arrElem = arr[i];
			mappedArr[arrElem._id] = arrElem;
			mappedArr[arrElem._id].levels = [];
			mappedArr[arrElem._id].children = [];
		}

		for (const id in mappedArr) {
			if (mappedArr.hasOwnProperty(id)) {
				mappedElem = mappedArr[id];
				// If the element is not at the root level, add it to its parent array of children.
				if (mappedElem.parent) {
					mappedArr[mappedElem.parent].children.push(mappedArr[mappedElem._id]);
					mappedArr[mappedElem._id].top_unit = mappedArr[mappedElem.parent];
					tree.push(mappedElem);
				}
				// If the element is at the root level, add it to first level elements array.
				else {
					tree.push(mappedElem);
				}
			}
		}
		for (const unit of tree) {
			let currentUnit = unit;
			unit.levels.push(unit);
			while (currentUnit.top_unit) {
				unit.levels.push(currentUnit.top_unit);
				currentUnit = currentUnit.top_unit;
			}
			unit.levels = unit.levels.reverse();
			orderedTree.push(unit);
		}
		return orderedTree.reverse();
	}
	unflattenTree(arr: any): any[] {
		const tree = [];
		const mappedArr = {};
		let arrElem;
		let mappedElem;

		// First map the nodes of the array to an object -> create a hash table.
		for (let i = 0, len = arr.length; i < len; i++) {
			arrElem = arr[i];
			mappedArr[arrElem._id] = arrElem;
			mappedArr[arrElem._id].levels = [];
			mappedArr[arrElem._id].children = [];
		}

		for (const id in mappedArr) {
			if (mappedArr.hasOwnProperty(id)) {
				mappedElem = mappedArr[id];
				// If the element is not at the root level, add it to its parent array of children.
				if (mappedElem.parent) {
					mappedArr[mappedElem.parent].children.push(mappedArr[mappedElem._id]);
					mappedArr[mappedElem._id].top_unit = mappedArr[mappedElem.parent];
				}
				// If the element is at the root level, add it to first level elements array.
				else {
					tree.push(mappedElem);
				}
			}
		}
		return tree;
	}

	constructor(private http: HttpClient) {}

	get(id: string, filter: {}): Observable<any> {
		return this.http.get(`${apiPaths.admin.orgStructure.units.replace('{id}', id)}`, filter).pipe(
			map((response: any) => {
				const list = response.docs;
				return this.unflatten(list);
			}),
		);
	}
	getTree(id: string, filter: {}): Observable<any> {
		return this.http.get(`${apiPaths.admin.orgStructure.units.replace('{id}', id)}`, { params: filter }).pipe(
			map((response: any) => {
				const list = response.docs;
				return this.unflattenTree(list);
			}),
		);
	}
	getParentLevelUnits(levelId: string | null): Observable<any> {
		return this.http
			.get(`${apiPaths.admin.orgStructure.parentLevelUnits.replace('{level_id}', levelId || '')}`)
			.pipe(
				map((response: any) => {
					return response;
				}),
			);
	}
	getHiringManager(limit?: number): Observable<any> {
		return this.http.get(`${apiPaths.admin.orgStructure.hiringManagers}?limit=${limit}`).pipe(
			map((response: any) => {
				return response;
			}),
		);
	}

	getUnit(unitId: string): Observable<any> {
		return this.http.get(`${apiPaths.admin.orgStructure.getUnit.replace('{unit_id}', unitId)}`);
	}
	createUnit(unit: Unit): Observable<any> {
		return this.http.post(`${apiPaths.admin.orgStructure.createUnits}`, unit);
	}

	updateUnit(unit: any): Observable<any> {
		return this.http.put(`${apiPaths.admin.orgStructure.updateUnit.replace('{unit_id}', unit._id)}`, unit);
	}

	deleteUnit(unit: any): Observable<any> {
		return this.http.delete(`${apiPaths.admin.orgStructure.deleteUnit.replace('{unit_id}', unit._id)}`);
	}
}
