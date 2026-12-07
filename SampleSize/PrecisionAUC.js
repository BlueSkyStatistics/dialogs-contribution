/**
  * This file is protected by copyright (c) 2023-2025 by BlueSky Statistics, LLC.
  * All rights reserved. The copy, modification, or distribution of this file is not
  * allowed without the prior written permission from BlueSky Statistics, LLC.
 */












class PrecisionAUC extends baseModal {
    static dialogId = 'PrecisionAUC'
    static t = baseModal.makeT(PrecisionAUC.dialogId)

    constructor() {
        var config = {
            id: PrecisionAUC.dialogId,
            label: PrecisionAUC.t('title'),
			splitProcessing: false,
            modalType: "one",
            RCode: `
library(presize)

## ---- input check: leave exactly one quantity blank; the rest runs only when the check passes ----
ss_given <- list({{selected.n | safe}} {{selected.width | safe}} NULL)
ss_solve <- NULL
ss_solve <- BSkySampleSizeCheck(
    unknowns = list("Sample Size" = ss_given[["n"]],
                    "Confidence Interval Width" = ss_given[["conf.width"]]),
    ranges   = list("Confidence Level" = list(value = {{selected.conflevel | safe}}, lo = 0, hi = 1),
                    "AUC" = list(value = {{selected.auc | safe}}, lo = 0, hi = 1),
                    "Outcome Prevalence" = list(value = {{selected.prev | safe}}, lo = 0, hi = 1)))
if (!is.null(ss_solve) && (!is.null(ss_given[["conf.width"]]) && any(ss_given[["conf.width"]] <= 0))) { ss_solve <- NULL; stop("Confidence Interval Width must be greater than 0.", call. = FALSE) }

if (!is.null(ss_solve)) {

precision_result <- prec_auc(auc={{selected.auc | safe}}, {{selected.n | safe}}  {{selected.width | safe}} conf.level={{selected.conflevel | safe}}, prev={{selected.prev | safe}}) 

BSkyFormat(unlist(precision_result), singleTableOutputHeader="Precision Results")
} # end of input check
`
        };
        var objects = {
			howtouse: {
				el: new labelVar(config, {
					label: PrecisionAUC.t('howtouse'), 
					style: "mb-3", 
					h:8
				})
			},
			n: {
				el: new input(config, {
					no: 'n',
					label: PrecisionAUC.t('n'),
					placeholder: "",
					extraction: "TextAsIs",
					type: "numeric",
					allow_spaces: true,
					value: "",
					width:"w-25",
					wrapped: "n=%val%, "
				})
			},
			width: {
				el: new input(config, {
					no: 'width',
					label: PrecisionAUC.t('width'),
					placeholder: "",
					extraction: "TextAsIs",
					type: "numeric",
					allow_spaces: true,
					value: "",
					width:"w-25",
					wrapped: "conf.width=%val%, "
				})
			},
			auc: {
				el: new input(config, {
					no: 'auc',
					label: PrecisionAUC.t('auc'),
					style: "mt-5",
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
					label: PrecisionAUC.t('conflevel'),
					placeholder: ".95",
					extraction: "TextAsIs",
					type: "numeric",
					allow_spaces: true,
					required: true,
					value: ".95",
					width:"w-25"
				})
			},
			prev: {
				el: new input(config, {
					no: 'prev',
					label: PrecisionAUC.t('prev'),
					placeholder: "",
					extraction: "TextAsIs",
					type: "numeric",
					allow_spaces: true,
					required: true,
					value: "",
					width:"w-25"
				})
			}		
        };
        const content = {
            items: [objects.howtouse.el.content, objects.n.el.content, objects.width.el.content, 
					objects.auc.el.content, objects.conflevel.el.content, objects.prev.el.content
					],
            nav: {
                name: PrecisionAUC.t('navigation'),
                icon: "icon-auc",
				datasetRequired: false,
                modal: config.id
            }
        };
        super(config, objects, content);
        
        this.help = {
            title: PrecisionAUC.t('help.title'),
            r_help: PrecisionAUC.t('help.r_help'), //r_help: "help(data,package='utils')",
            body: PrecisionAUC.t('help.body')
        }
;
    }
		
	
}

module.exports = {
    render: () => new PrecisionAUC().render()
}
