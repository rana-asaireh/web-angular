import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConfirmRankModalComponent } from './confirm-rank-modal.component';

describe('ConfirmRankModalComponent', () => {
	let component: ConfirmRankModalComponent;
	let fixture: ComponentFixture<ConfirmRankModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ConfirmRankModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ConfirmRankModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
