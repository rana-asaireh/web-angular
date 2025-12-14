import {
	Component,
	ComponentFactoryResolver,
	Injector,
	ElementRef,
	Input,
	ComponentFactory,
	ComponentRef,
	OnDestroy,
	DoCheck,
	Output,
	EventEmitter,
} from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { LogoComponent } from '@shared/components/logo/logo.component';
import { StandardEvaluationFormComponent } from './standard-evaluation/standard-evaluation-form/standard-evaluation-form.component';
import { SafeHtmlPipe } from '@shared/pipes/safe-html.pipe';

@Component({
	selector: 'hyr-content-viewer',
	template: '',
})
export class ContentViewerComponent implements OnDestroy, DoCheck {
	@Output() totalScoreChanged = new EventEmitter();
	private hostElement: HTMLElement;
	private embeddedComponentFactories: Map<string, ComponentFactory<any>> = new Map();
	private embeddedComponents: ComponentRef<any>[] = [];
	componentsList = [StandardEvaluationFormComponent, LogoComponent];
	xmlDoc: Document | null = null;

	constructor(
		componentFactoryResolver: ComponentFactoryResolver,
		elementRef: ElementRef,
		private injector: Injector,
		public translate: TranslateService,
		private safeHtmlPipe: SafeHtmlPipe,
	) {
		this.hostElement = elementRef.nativeElement;
		this.componentsList.forEach((component: any) => {
			const factory = componentFactoryResolver.resolveComponentFactory(component);
			this.embeddedComponentFactories.set(factory.selector, factory);
		});
	}

	@Input()
	set content(content: any) {
		this.ngOnDestroy();
		if (content) {
			this.buildComponents(content);
		}
	}

	private buildComponents(content: any): void {
		this.hostElement.innerHTML = this.safeHtmlPipe.transform(content.content, false) || '';
		if (!content || !content.content) {
			return;
		}

		this.embeddedComponentFactories.forEach((factory: ComponentFactory<any>, selector: string) => {
			const embeddedComponentElements = this.hostElement.querySelectorAll(selector);

			if (embeddedComponentElements) {
				Object.values(embeddedComponentElements).forEach((element: Element) => {
					// convert NodeList into an array
					const projectableNodes = [Array.prototype.slice.call(element.childNodes)];

					const embeddedComponent = factory.create(this.injector, projectableNodes, element);

					if (embeddedComponent.componentType === StandardEvaluationFormComponent) {
						embeddedComponent.instance.categories = content.inputs.categories;
						embeddedComponent.instance.form = content.inputs.form;
						embeddedComponent.instance.isPreview = content.inputs.isPreview;
						embeddedComponent.instance.formValue = content.inputs.formValue;
						embeddedComponent.instance.disableForm = content.inputs.disableForm;
						embeddedComponent.instance.totalScore = content.inputs.totalScore;
						embeddedComponent.instance.markingCriteria = content.inputs.markingCriteria;
						embeddedComponent.instance.recommendationOptions = content.inputs.recommendationOptions;
						embeddedComponent.instance.evaluationFormName = content.inputs.evaluationFormName;
						embeddedComponent.instance.interviewId = content.inputs.interviewId;
						embeddedComponent.instance.themeContent = content.inputs.themeContent;
						embeddedComponent.instance.scoreFullMark = content.inputs.scoreFullMark;
						embeddedComponent.instance.evaluationFormScore = content.inputs.evaluationFormScore;
						embeddedComponent.instance.showComment = content.inputs.showComment;
						embeddedComponent.instance.hideQuestionWeight = content.inputs.hideQuestionWeight;
						embeddedComponent.instance.totalScoreEvent.subscribe((value: number) => {
							this.totalScoreChanged.emit(value);
						});
						embeddedComponent.instance.evaluationFormGeneralCommentsRequired =
							content.inputs.evaluationFormGeneralCommentsRequired;
					} else {
						// logo
						embeddedComponent.instance.clickable = false;
						embeddedComponent.instance.loadDefaultLogo = true;
					}
					this.embeddedComponents.push(embeddedComponent);
				});
			}
		});
	}

	ngDoCheck(): void {
		this.embeddedComponents.forEach(comp => comp.changeDetectorRef.detectChanges());
	}

	ngOnDestroy(): void {
		// destroy these components else there will be memory leaks
		this.embeddedComponents.forEach(comp => comp.destroy());
		this.embeddedComponents.length = 0;
	}
}
