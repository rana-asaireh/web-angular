import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExpiryDateModalComponent } from './expiry-date-modal.component';

describe('ExpiryDateModalComponent', () => {
	let component: ExpiryDateModalComponent;
	let fixture: ComponentFixture<ExpiryDateModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ExpiryDateModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ExpiryDateModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
