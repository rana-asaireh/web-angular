import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InviewsJobSubmitFormComponent } from './inviews-job-submit-form.component';

describe('InviewsJobSubmitFormComponent', () => {
	let component: InviewsJobSubmitFormComponent;
	let fixture: ComponentFixture<InviewsJobSubmitFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [InviewsJobSubmitFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(InviewsJobSubmitFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
