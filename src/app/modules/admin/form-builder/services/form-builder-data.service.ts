import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { DRAG_DROP_EFFECTS } from '@shared/constants';

@Injectable({
	providedIn: 'root',
})
export class FormBuilderDataService {
	dragDropEffects = DRAG_DROP_EFFECTS;
	constructor() {}

	/**
	 * get available inputs list
	 * @return Observable
	 */
	getAvailableInputsList(): Observable<any> {
		return of([
			{
				content: 'I was originally right',
				effectAllowed: 'move',
				disable: false,
				handle: false,
				isSection: false,
			},
			{
				content: 'Section',
				effectAllowed: this.dragDropEffects.MOVE,
				disable: false,
				handle: false,
				isSection: true,
				_id: '1312312312',
				subSections: [
					{
						content: 'Sub 1',
						effectAllowed: this.dragDropEffects.MOVE,
						disable: false,
						handle: false,
						isSection: false,
					},
					{
						content: 'Sub 2',
						effectAllowed: this.dragDropEffects.MOVE,
						disable: false,
						handle: false,
						isSection: false,
					},
				],
			},
			{
				content: 'Work Experience ',
				effectAllowed: this.dragDropEffects.MOVE,
				disable: false,
				handle: false,
				isSection: true,
				_id: '123123123312',
				subSections: [
					{
						content: 'Sub Work Experience 1',
						effectAllowed: this.dragDropEffects.MOVE,
						disable: false,
						handle: false,
						isSection: false,
					},
					{
						content: 'Sub 2 Work Experience',
						effectAllowed: this.dragDropEffects.MOVE,
						disable: false,
						handle: false,
						isSection: false,
					},
					{
						content: 'Sub 3 Work Experience',
						effectAllowed: this.dragDropEffects.MOVE,
						disable: false,
						handle: false,
						isSection: false,
					},
				],
			},
			{
				content: 'Righter',
				effectAllowed: this.dragDropEffects.MOVE,
				disable: false,
				handle: false,
			},
			{
				content: 'Rightest',
				effectAllowed: this.dragDropEffects.COPY_MOVE,
				disable: false,
				handle: false,
			},
			{
				content: 'Right move',
				effectAllowed: this.dragDropEffects.MOVE,
				disable: false,
				handle: true,
			},
		]);
	}
}
