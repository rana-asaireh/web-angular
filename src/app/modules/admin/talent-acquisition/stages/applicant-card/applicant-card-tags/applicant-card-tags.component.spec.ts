import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApplicantCardTagsComponent } from './applicant-card-tags.component';

describe('ApplicantCardTagsComponent', () => {
	let component: ApplicantCardTagsComponent;
	let fixture: ComponentFixture<ApplicantCardTagsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ApplicantCardTagsComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ApplicantCardTagsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
