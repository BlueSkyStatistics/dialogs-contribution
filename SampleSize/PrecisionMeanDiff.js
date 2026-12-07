/**
  * This file is protected by copyright (c) 2023-2025 by BlueSky Statistics, LLC.
  * All rights reserved. The copy, modification, or distribution of this file is not
  * allowed without the prior written permission from BlueSky Statistics, LLC.
 */












class PrecisionMeanDiff extends baseModal {
    static dialogId = 'PrecisionMeanDiff'
    static t = baseModal.makeT(PrecisionMeanDiff.dialogId)

    constructor() {
        var config = {
            id: PrecisionMeanDiff.dialogId,
            label: PrecisionMeanDiff.t('title'),
			splitProcessing: false,
            modalType: "one",
            RCode: `
library(presize)

## ---- input check: leave exactly one quantity blank; the rest runs only when the check passes ----
ss_given <- list({{selected.n1 | safe}} {{selected.width | safe}} NULL)
ss_solve <- NULL
ss_solve <- BSkySampleSizeCheck(
    unknowns = list("Group 1 Sample Size" = ss_given[["n1"]],
                    "Confidence Interval Width" = ss_given[["conf.width"]]),
    ranges   = list("Confidence Level" = list(value = {{selected.conflevel | safe}}, lo = 0, hi = 1),
                    "Ratio of Group 2 to Group 1 Sample Size" = list(value = {{selected.ratio | safe}}, lo = 0, hi = Inf),
                    "Group 1 Standard Deviation" = list(value = {{selected.sd1 | safe}}, lo = 0, hi = Inf),
                    "Group 2 Standard Deviation" = list(value = {{selected.sd2 | safe}}, lo = 0, hi = Inf)))
if (!is.null(ss_solve) && (!is.null(ss_given[["conf.width"]]) && any(ss_given[["conf.width"]] <= 0))) { ss_solve <- NULL; stop("Confidence Interval Width must be greater than 0.", call. = FALSE) }

if (!is.null(ss_solve)) {

precision_result <- prec_meandiff(delta={{selected.meandiff | safe}}, {{selected.n1 | safe}}  {{selected.width | safe}} conf.level={{selected.conflevel | safe}}, r={{selected.ratio | safe}}, sd1={{selected.sd1 | safe}}, sd2={{selected.sd2 | safe}}, variance="{{selected.variance | safe}}") 

BSkyFormat(unlist(precision_result), singleTableOutputHeader="Precision Results")
} # end of input check
`
        };
        var objects = {
			howtouse: {
				el: new labelVar(config, {
					label: PrecisionMeanDiff.t('howtouse'), 
					style: "mb-3", 
					h:8
				})
			},
			n1: {
				el: new input(config, {
					no: 'n1',
					label: PrecisionMeanDiff.t('n1'),
					placeholder: "",
					extraction: "TextAsIs",
					type: "numeric",
					allow_spaces: true,
					value: "",
					width:"w-25",
					wrapped: "n1=%val%, "
				})
			},
			width: {
				el: new input(config, {
					no: 'width',
					label: PrecisionMeanDiff.t('width'),
					placeholder: "",
					extraction: "TextAsIs",
					type: "numeric",
					allow_spaces: true,
					value: "",
					width:"w-25",
					wrapped: "conf.width=%val%, "
				})
			},
			ratio: {
				el: new input(config, {
					no: 'ratio',
					label: PrecisionMeanDiff.t('ratio'),
					style: "mt-5",
					required: true,
					extraction: "TextAsIs",
					type: "numeric",
					allow_spaces:true,
					value: "1",
					width:"w-25"
				})
			},			
			meandiff: {
				el: new input(config, {
					no: 'meandiff',
					label: PrecisionMeanDiff.t('meandiff'),
					required: true,
					extraction: "TextAsIs",
					type: "numeric",
					allow_spaces:true,
					value: "",
					width:"w-25"
				})
			},
			sd1: {
				el: new input(config, {
					no: 'sd1',
					label: PrecisionMeanDiff.t('sd1'),
					required: true,
					extraction: "TextAsIs",
					type: "numeric",
					allow_spaces:true,
					value: "",
					width:"w-25"
				})
			},
			sd2: {
				el: new input(config, {
					no: 'sd2',
					label: PrecisionMeanDiff.t('sd2'),
					required: true,
					extraction: "TextAsIs",
					type: "numeric",
					allow_spaces:true,
					value: "",
					width:"w-25"
				})
			},			
			conflevel: {
				el: new input(config, {
					no: 'conflevel',
					label: PrecisionMeanDiff.t('conflevel'),
					placeholder: ".95",
					extraction: "TextAsIs",
					type: "numeric",
					allow_spaces: true,
					required: true,
					value: ".95",
					width:"w-25"
				})
			},
			variance: {
				el: new comboBox(config, {
					no: "variance",
					label: PrecisionMeanDiff.t('variance'),
					multiple: false,
					extraction: "NoPrefix|UseComma",
					options: ["equal", "unequal"],
					default: "equal"
				})
			}			
        };
        const content = {
            items: [objects.howtouse.el.content, objects.n1.el.content, objects.width.el.content, 
					objects.ratio.el.content, objects.meandiff.el.content, objects.sd1.el.content, objects.sd2.el.content, objects.conflevel.el.content, objects.variance.el.content
					],
            nav: {
                name: PrecisionMeanDiff.t('navigation'),
                icon: "icon-t2",
				datasetRequired: false,
                modal: config.id
            }
        };
        super(config, objects, content);
        
        this.help = {
            title: PrecisionMeanDiff.t('help.title'),
            r_help: PrecisionMeanDiff.t('help.r_help'), //r_help: "help(data,package='utils')",
            body: PrecisionMeanDiff.t('help.body')
        }
;
    }
		
	
}

module.exports = {
    render: () => new PrecisionMeanDiff().render()
}
