# Master-web

## Git and Branching

1. each branch should have author name and ticket number with ticket title, for example **ahmad/HYR-37-setup-the-environment-and-the-main-layout **
2. each commit should contain **ticket number **, notice that we should always use **main ticket ** number not sub ticket.
3. notice that we have a pre-commit hook that will do prettier format and tslint, and pre-push hook that will do ng build, so you will notice some delay when pushing.
4. when you create a branch, make sure you take it from master, and when you create a pull request to add all front-end devs as a reviewers and the pr should be to staging.

## File Structure

1. we will have file structur as folllows, we have main moduels: admin and jobseeker and authintication (login)
2. in each feaute we will have module and routes files, notice not routing module, just routes files, and we will import the routes file from each feature module ie: users, into the routing module of the main module, like admin.
3. we will have also a three main layouts: authinticated, not found and unauthinticated, they will hold the basic layout in each case.
4. anything can be shared should be in shared folder, components, pips, constants and services.
5. no template in the same component.ts file, we should use separate html file for ts
6. we will use angular-cli as much as we can, this will provide consistency.
   📦src

┣ 📂app

┃ ┣ 📂layout

┃ ┃ ┣ 📂authenticated-layout

┃ ┃ ┣ 📂page-not-found-layout

┃ ┃ ┗ 📂unauthenticated-layout

┃ ┣ 📂modules

┃ ┃ ┣ 📂admin

┃ ┃ ┃ ┣ 📂users

┃ ┃ ┃ ┃ ┣ 📂user-detail

┃ ┃ ┃ ┃ ┣ 📂users-list

┃ ┃ ┃ ┃ ┣ 📜users-routes.ts

┃ ┃ ┃ ┃ ┣ 📜users.component.html

┃ ┃ ┃ ┃ ┣ 📜users.component.ts

┃ ┃ ┃ ┃ ┗ 📜users.module.ts

┃ ┃ ┃ ┣ 📜admin-routing.module.ts

┃ ┃ ┃ ┣ 📜admin.component.html

┃ ┃ ┃ ┣ 📜admin.component.ts

┃ ┃ ┃ ┗ 📜admin.module.ts

┃ ┃ ┣ 📂jobseeker

┃ ┃ ┃ ┗ 📜jobseeker.module.ts

┃ ┃ ┗ 📂login

┃ ┃ ┃ ┣ 📂login

┃ ┃ ┃ ┃ ┣ 📜login.component.html

┃ ┃ ┃ ┃ ┣ 📜login.component.scss

┃ ┃ ┃ ┃ ┣ 📜login.component.spec.ts

┃ ┃ ┃ ┃ ┗ 📜login.component.ts

┃ ┃ ┃ ┗ 📜login.module.ts

┃ ┣ 📂shared

┃ ┃ ┣ 📂components

┃ ┃ ┃ ┣ 📂autocomplete

┃ ┃ ┃ ┣ 📂footer

┃ ┃ ┃ ┗ 📂header

┃ ┃ ┣ 📂services

┃ ┃ ┃ ┗ 📂current-user

┃ ┃ ┃ ┃ ┣ 📜current-user.service.spec.ts

┃ ┃ ┃ ┃ ┗ 📜current-user.service.ts

┃ ┃ ┣ 📜api-paths.ts

┃ ┃ ┗ 📜constants.ts

┃ ┣ 📜app-routing.module.ts

┃ ┣ 📜app.component.html

┃ ┣ 📜app.component.scss

┃ ┣ 📜app.component.spec.ts

┃ ┣ 📜app.component.ts

┃ ┗ 📜app.module.ts

## Styling

1. we will use boostap (css only, no js) as the main library in styling, we will use ng-bootstrap library for basic widgets built with bootstrap
2. we will utilize bootstrap utility classes as much as we can, if there is a specific style that can not be styled with bootstap utility classes, we add class with the needed styling in componenet style file. check this link https://getbootstrap.com/docs/4.0/utilities/flex/
3. before you write/override any css preoperty, like color, border, font, margin and padding make sure you use global variables which exist in src\app\styles\variables.scss and in node_modules\bootstrap\scss_variables.scss.
4. make sure when you test your layout to test its responsivness and with different langauges .

## Testing

1. each component, service, pip and guard should have test file i.e. login.component.spec.ts
2. we should do at least the happy scenario test for any component.

## Translations

1. any hard codded text should be translatable
2. we have two files to add translations in, assets/i18n/en.json and assets/i18/ar.json
3. in each file we have different sections, Dashboard, Jobs and Candidates and ....
4. any translatable text should be below one of theses sections like this:

ar.json:

>     "Dashboard": {
>     	"ADD_NEW_ROLE": "اضف دور جديد"
>     },

en.json

>     "Dashboard": {
>         "ADD_NEW_ROLE": "Add new role"
>     },

and should be accessed like this

> <p>{{ 'Dashboard.ADD_NEW_ROLE' | translate }}</p>

5. translation library we use https://github.com/ngx-translate/core

## General Suggestions

1. try use vs code and code spell check extension to avoid spelling issues.

## Reusable Components

### Core Input Components

We have list of form input components that can be generated dynamically by schema,
with the following main props **label, classes, disabled, loading, size, type, config: {optional props}**, here the main core inputs:

1. TextBox, default type is **text** and can accept any input type, its expose (textBoxUpdated) event.
2. Textarea.
3. Radio.
4. Checkbox, its expose (checkboxUpdated) event.
5. Dropdown, by default is single select, using **multiple** prop can be multi select.
6. Datepicker.
7. Button, with the following **props label, classes, disabled, loading, size, type**.
8. FileUpload, its expose (fileUpdated) event.
9. PhoneInput, its expose (checkboxUpdated) event.
10. Counter, its exposes (increment) and (decrement) events.

Schema example

```
const schema: InputBase<string>[] = [
      new TextBox({
        key: 'firstName',
        label: 'First name',
        value: '',
        validation : {
          required: true,
          min: 2,
          max: 50,
        },
      }),
      new Dropdown({
        key: 'multiple',
        label: 'Multiple',
        options: [
          {id: 1, key: 'solid', value: 'Solid'},
          {id: 2, key: 'great', value: 'Great'},
          {id: 3, key: 'good', value: 'Good'},
          {id: 4, key: 'unproven', value: 'Unproven'}
        ],
        config: {
          multiple: true
        }
      }),
    ];
```

We can generate the schema from any source ** backend, json file ... **

The component class for the form can be like the following:

```
export class FormComponent implements OnInit {
  @Input() formInputs: InputBase<any>[];
  form: FormGroup | undefined;
  payLoad = '';

  constructor(private inputsGenerator: InputsGeneratorService) {}

  ngOnInit(): void {
    this.form = this.inputsGenerator.generateFormGroup(this.formInputs);
  }

  onSubmit = () => {
  }
}
```

In the template, we can pass the generated form groups using the passed schema

```
 <form (ngSubmit)="onSubmit()" [formGroup]="form">
        <div *ngFor="let input of formInputs">
            <div class="mb-2">
                <hyr-form-input [input]="input" [form]="form"></hyr-form-input>
            </div>
        </div>
        <hyr-button label="Submit" type="submit"
                    [classes]="'btn-outline-primary'"
                    [disabled]="!form.valid" ></hyr-button>
    </form>
```

### Shared app Components

List of main shared components:

1. arrow-stepper.
2. list-card.
3. spinner.
4. alert.
5. box-card.
6. letters-selector.
7. modal.
8. pagination.
9. left-nav.
10. search-bar.
11. toast.
12. user-card
13. header.
14. footer.
15. logo.
16. rating
17. slider-range

### Slider range

you can use it to get range value

#### use

```
<hyr-slider-range></hyr-slider-range>
```

#### inputs

1. **min** default = 0
2. **max** default = 10000
3. **step** default = 1

#### Output event

    changed{from, to}

### Rating

rating stars could be used as the following example to show 2 of 5 stars rating:

```
<hyr-rating [rate]="2"></hyr-rating>
```

the component has the following inputs:

-   rate(number): number of selected stars
-   readonly(boolean): default true, for not selectable stars
-   max(number): default 5, to specify number of stars

as the component has the following output:

-   rateChanged: emits the number of selected stars

### Spinner

### Paginator

### Button Spinner

### User Card

used in header, display user, user role and user avatar

## Development server

Run `ng serve` for a dev server. Navigate to `http://localhost:4200/`. The app will automatically reload if you change any of the source files.

## Code scaffolding

Run `ng generate component component-name` to generate a new component. You can also use `ng generate directive|pipe|service|class|guard|interface|enum|module`.

## Build

Run `ng build` to build the project. The build artifacts will be stored in the `dist/` directory. Use the `--prod` flag for a production build.

## Running unit tests

Run `ng test` to execute the unit tests via [Karma](https://karma-runner.github.io).

## Running end-to-end tests

Run `ng e2e` to execute the end-to-end tests via [Protractor](http://www.protractortest.org/).

## Further help

To get more help on the Angular CLI use `ng help` or go check out the [Angular CLI Overview and Command Reference](https://angular.io/cli) page.

