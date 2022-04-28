import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MoveToUnsuccessfulModalComponent } from './move-to-unsuccessful-modal.component';

describe('MoveToUnsuccessfulModalComponent', () => {
	let component: MoveToUnsuccessfulModalComponent;
	let fixture: ComponentFixture<MoveToUnsuccessfulModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [MoveToUnsuccessfulModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(MoveToUnsuccessfulModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
