import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApplicantMainInfoComponent } from './applicant-main-info.component';

describe('ApplicantMainInfoComponent', () => {
	let component: ApplicantMainInfoComponent;
	let fixture: ComponentFixture<ApplicantMainInfoComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ApplicantMainInfoComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ApplicantMainInfoComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
