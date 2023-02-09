import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApplicantActionsListComponent } from './applicant-actions-list.component';

describe('ApplicantActionsListComponent', () => {
	let component: ApplicantActionsListComponent;
	let fixture: ComponentFixture<ApplicantActionsListComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ApplicantActionsListComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ApplicantActionsListComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
