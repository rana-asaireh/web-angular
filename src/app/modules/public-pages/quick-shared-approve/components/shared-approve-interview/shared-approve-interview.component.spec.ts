import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SharedApproveInterviewComponent } from './shared-approve-interview.component';

describe('SharedApproveInterviewComponent', () => {
	let component: SharedApproveInterviewComponent;
	let fixture: ComponentFixture<SharedApproveInterviewComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SharedApproveInterviewComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SharedApproveInterviewComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
