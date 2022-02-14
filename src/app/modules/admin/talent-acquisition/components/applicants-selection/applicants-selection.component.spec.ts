import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApplicantsSelectionComponent } from './applicants-selection.component';

describe('ApplicantsSelectionComponent', () => {
	let component: ApplicantsSelectionComponent;
	let fixture: ComponentFixture<ApplicantsSelectionComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ApplicantsSelectionComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ApplicantsSelectionComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
