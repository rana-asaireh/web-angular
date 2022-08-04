import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AcceptProfileModalComponent } from './accept-profile-modal.component';

describe('AcceptProfileModalComponent', () => {
	let component: AcceptProfileModalComponent;
	let fixture: ComponentFixture<AcceptProfileModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [AcceptProfileModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(AcceptProfileModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
