import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApplyToJobModalComponent } from './apply-to-job-modal.component';

describe('ApplyToJobModalComponent', () => {
	let component: ApplyToJobModalComponent;
	let fixture: ComponentFixture<ApplyToJobModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ApplyToJobModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ApplyToJobModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
