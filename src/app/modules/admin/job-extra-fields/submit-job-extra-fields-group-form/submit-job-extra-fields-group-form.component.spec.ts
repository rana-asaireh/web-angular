import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SubmitJobExtraFieldsGroupFormComponent } from './submit-job-extra-fields-group-form.component';

describe('SubmitJobExtraFieldsFormComponent', () => {
	let component: SubmitJobExtraFieldsGroupFormComponent;
	let fixture: ComponentFixture<SubmitJobExtraFieldsGroupFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SubmitJobExtraFieldsGroupFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SubmitJobExtraFieldsGroupFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
