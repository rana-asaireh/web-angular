import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InviewsJobsModalComponent } from './inviews-jobs-modal.component';

describe('InviewsJobsModalComponent', () => {
	let component: InviewsJobsModalComponent;
	let fixture: ComponentFixture<InviewsJobsModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [InviewsJobsModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(InviewsJobsModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
