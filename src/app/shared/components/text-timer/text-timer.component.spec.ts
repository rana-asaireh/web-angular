import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TextTimerComponent } from './text-timer.component';

describe('TextTimerComponent', () => {
	let component: TextTimerComponent;
	let fixture: ComponentFixture<TextTimerComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [TextTimerComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(TextTimerComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
