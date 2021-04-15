import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BoardingActionFormComponent } from './boarding-action-form.component';

describe('BoardingActionFormComponent', () => {
	let component: BoardingActionFormComponent;
	let fixture: ComponentFixture<BoardingActionFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [BoardingActionFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(BoardingActionFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
