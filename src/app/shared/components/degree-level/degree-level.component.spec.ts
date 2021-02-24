import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DegreeLevelComponent } from './degree-level.component';

describe('DegreeLevelComponent', () => {
	let component: DegreeLevelComponent;
	let fixture: ComponentFixture<DegreeLevelComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [DegreeLevelComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(DegreeLevelComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
