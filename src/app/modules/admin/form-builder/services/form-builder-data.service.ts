import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

@Injectable({
	providedIn: 'root',
})
export class FormBuilderDataService {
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
				effectAllowed: 'move',
				disable: false,
				handle: false,
				isSection: true,
				_id: '1312312312',
				subSections: [
					{
						content: 'Sub 1',
						effectAllowed: 'move',
						disable: false,
						handle: false,
						isSection: false,
					},
					{
						content: 'Sub 2',
						effectAllowed: 'move',
						disable: false,
						handle: false,
						isSection: false,
					},
				],
			},
			{
				content: 'Education experience',
				effectAllowed: 'move',
				disable: false,
				handle: false,
				isSection: true,
				_id: '131234412312',
				subSections: [
					{
						content: 'Sub 1',
						effectAllowed: 'move',
						disable: false,
						handle: false,
						isSection: false,
					},
					{
						content: 'Sub 2',
						effectAllowed: 'move',
						disable: false,
						handle: false,
						isSection: false,
					},
				],
			},
			{
				content: 'skills',
				effectAllowed: 'move',
				disable: false,
				handle: false,
				isSection: true,
				_id: '131234412312',
			},
			{
				content: 'Work Experience ',
				effectAllowed: 'move',
				disable: false,
				handle: false,
				isSection: true,
				_id: '123123123312',
				subSections: [
					{
						content: 'Sub Work Experience 1',
						effectAllowed: 'move',
						disable: false,
						handle: false,
						isSection: false,
					},
					{
						content: 'Sub 2 Work Experience',
						effectAllowed: 'move',
						disable: false,
						handle: false,
						isSection: false,
					},
					{
						content: 'Sub 3 Work Experience',
						effectAllowed: 'move',
						disable: false,
						handle: false,
						isSection: false,
					},
				],
			},
			{
				content: 'Righter',
				effectAllowed: 'move',
				disable: false,
				handle: false,
			},
			{
				content: 'Rightest',
				effectAllowed: 'copyMove',
				disable: false,
				handle: false,
			},
			{
				content: 'Right move',
				effectAllowed: 'move',
				disable: false,
				handle: true,
			},
		]);
	}
}
