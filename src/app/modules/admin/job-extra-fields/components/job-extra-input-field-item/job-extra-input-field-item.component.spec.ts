import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobExtraInputFieldItemComponent } from './job-extra-input-field-item.component';

describe('InputBuilderModalComponent', () => {
	let component: JobExtraInputFieldItemComponent;
	let fixture: ComponentFixture<JobExtraInputFieldItemComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [JobExtraInputFieldItemComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(JobExtraInputFieldItemComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
