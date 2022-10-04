import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FoldersDetailsV2Component } from './folders-details-v2.component';

describe('FoldersDetailsV2Component', () => {
	let component: FoldersDetailsV2Component;
	let fixture: ComponentFixture<FoldersDetailsV2Component>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [FoldersDetailsV2Component],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(FoldersDetailsV2Component);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
