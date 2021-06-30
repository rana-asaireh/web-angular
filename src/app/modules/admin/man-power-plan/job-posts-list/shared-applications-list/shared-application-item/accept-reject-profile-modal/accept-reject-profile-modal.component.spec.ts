import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AcceptRejectProfileModalComponent } from './accept-reject-profile-modal.component';

describe('AcceptRejectProfileModalComponent', () => {
	let component: AcceptRejectProfileModalComponent;
	let fixture: ComponentFixture<AcceptRejectProfileModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [AcceptRejectProfileModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(AcceptRejectProfileModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
