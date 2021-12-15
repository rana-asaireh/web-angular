import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobExtraInputFieldModalComponent } from './job-extra-input-field-modal.component';

describe('InputBuilderModalComponent', () => {
	let component: JobExtraInputFieldModalComponent;
	let fixture: ComponentFixture<JobExtraInputFieldModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [JobExtraInputFieldModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(JobExtraInputFieldModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
