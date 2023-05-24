import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ScrollableContainerWrapperComponent } from './scrollable-container-wrapper.component';

describe('ScrollableContainerWrapperComponent', () => {
	let component: ScrollableContainerWrapperComponent;
	let fixture: ComponentFixture<ScrollableContainerWrapperComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ScrollableContainerWrapperComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ScrollableContainerWrapperComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
