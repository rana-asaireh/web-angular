import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddRecruiterModalComponent } from './add-recruiter-modal.component';

describe('AddRankModalComponent', () => {
	let component: AddRecruiterModalComponent;
	let fixture: ComponentFixture<AddRecruiterModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [AddRecruiterModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(AddRecruiterModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
