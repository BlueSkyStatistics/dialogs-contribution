/**
  * This file is protected by copyright (c) 2023-2025 by BlueSky Statistics, LLC.
  * All rights reserved. The copy, modification, or distribution of this file is not
  * allowed without the prior written permission from BlueSky Statistics, LLC.
 */

/*
 * ---------------------------------------------------------------------------
 * CHANGE NOTES (this revision) - ported from SampleSizeOneMeanNew.js /
 * SampleSizeSurvivalCoxNew.js, using the same conventions.
 * ---------------------------------------------------------------------------
 * 1. Sample Size per Group, Power, Standard Deviation, and Significance
 *    Level now accept a comma-separated LIST of values. The R code builds
 *    an expand.grid() across every supplied value and calls
 *    power.anova.test() once per combination.
 *
 * 2. Number of Groups and Group Means are NOT vectorized: Group Means is
 *    itself a comma-separated list that defines a SINGLE effect-size
 *    scenario (via var(c(...))) - supporting multiple full sets of group
 *    means would need a different input format (e.g. semicolon-separated
 *    groups of comma lists) and is out of scope for this revision. Number
 *    of Groups stays a single spinner value, matching the original dialog.
 *
 * 3. The original dialog's third solve-mode ("compute detectable variance
 *    of the group means", which requires leaving Group Means blank) is NOT
 *    supported here, since Group Means is a free-text list rather than a
 *    single numeric field this patch's blank-to-solve-for mechanism can
 *    work with. Only Sample Size and Power can be solved for.
 *
 * 4. This dialog no longer needs the framework's "wrapped" input trick or
 *    the string-slicing workaround in prepareExecution() that reverse-
 *    engineered wrapped's rendered output - the RCode is now built
 *    explicitly (like all the other "New" dialogs), so Group Means is
 *    referenced directly via {{selected.grpmeans | safe}}.
 *
 * 5. A "Generate Power Curve Plot" checkbox + X-Axis dropdown + multi-select
 *    Group/Color By comboBox, with the same Inf-row filter, "points only
 *    when x doesn't uniquely determine y" fallback, auto-grouping when
 *    Group/Color By is left at None but other fields still vary, combined
 *    multi-field grouping, and the singleton-group geom_line() guard.
 *
 * 6. Chart Title / X Label / Y Label text inputs, a Legend Position
 *    dropdown, {{selected.BSkyThemes | safe}} for the shared app-wide
 *    ggplot theme, and a table footer noting the group means and number of
 *    groups used (fixed for the whole run), with row numbers suppressed.
 * ---------------------------------------------------------------------------
 */



class SampleSizeANOVA extends baseModal {
    static dialogId = 'SampleSizeANOVA'
    static t = baseModal.makeT(SampleSizeANOVA.dialogId)

    constructor() {
        var config = {
            id: SampleSizeANOVA.dialogId,
            label: SampleSizeANOVA.t('title'),
			splitProcessing: false,
            modalType: "one",
            RCode: `
## ---- input check: leave exactly one quantity blank; the rest runs only when the check passes ----
ss_given <- list({{selected.n | safe}} {{selected.grpmeans | safe}} {{selected.power | safe}} NULL)
ss_solve <- NULL
ss_solve <- BSkySampleSizeCheck(
    unknowns = list("Sample Size per Group" = ss_given[["n"]],
                    "Power" = ss_given[["power"]]),
    ranges   = list("Standard Deviation" = list(value = {{selected.sd | safe}}, lo = 0, hi = Inf),
                    "Significance Level" = list(value = {{selected.siglevel | safe}}, lo = 0, hi = 1)))
if (!is.null(ss_solve) && (length(c({{selected.meansonly | safe}})) != {{selected.numgrps | safe}})) { ss_solve <- NULL; stop("Number of Groups must match the number of Group Means entered.", call. = FALSE) }
if (!is.null(ss_solve) && (isTRUE(var(c({{selected.meansonly | safe}})) == 0))) { ss_solve <- NULL; stop("Group Means must not all be equal.", call. = FALSE) }

if (!is.null(ss_solve)) {
power_result <- power.anova.test(groups={{selected.numgrps | safe}}, {{selected.n | safe}} {{selected.grpmeans | safe}} {{selected.power | safe}} within.var={{selected.sd | safe}}^2, sig.level={{selected.siglevel | safe}})

            p <- p + labs(color = paste(vapply(groupvarsRaw, toShortLabel, character(1)), collapse = " x "))
        } else {
            # With no grouping and nothing else varying, only draw a
            # connecting line if x uniquely determines y.
            xHasMultipleY <- any(tapply(plotDat[[yvar]], plotDat[[xvar]],
                                          function(v) length(unique(v))) > 1)

BSkyFormat(spec_meanssd, singleTableOutputHeader="Specified Group Means and Common Pooled Standard Deviation")
BSkyFormat(unlist(power_result), singleTableOutputHeader="Power Results")
} # end of input check
`
        };
        var objects = {
			howtouse: {
				el: new labelVar(config, {
					label: SampleSizeANOVA.t('howtouse'), 
					style: "mb-3", 
					h:8
				})
			},
			numgrps: {
				el: new inputSpinner(config, {
					no: 'numgrps',
					label: SampleSizeANOVA.t('numgrps'),
					style: "mt-5",
					min: 2,
					max: 10000,
					step: 1,
					value: 3,
					extraction: "NoPrefix|UseComma"
				})
			},
			n: {
				el: new input(config, {
					no: 'n',
					label: SampleSizeANOVA.t('n'),
					placeholder: "e.g. 10,20,30",
					extraction: "TextAsIs",
					type: "text",
					allow_spaces: true,
					width:"w-50"
				})
			},
			grpmeans: {
				el: new input(config, {
					no: 'grpmeans',
					label: SampleSizeANOVA.t('grpmeans'),
					type: "character",
					allow_spaces: true,
					value: "20, 25, 40",
					extraction: "TextAsIs",
					width:"w-50"
				})
			},
			power: {
				el: new input(config, {
					no: 'power',
					label: SampleSizeANOVA.t('power'),
					extraction: "TextAsIs",
					type: "text",
					allow_spaces:true,
					value: "0.8",
					width:"w-50"
				})
			},
			sd: {
				el: new input(config, {
					no: 'sd',
					label: SampleSizeANOVA.t('sd'),
					style: "mt-5",
					extraction: "TextAsIs",
					type: "text",
					allow_spaces: true,
					required: true,
					width:"w-50"
				})
			},
			siglevel: {
				el: new input(config, {
					no: 'siglevel',
					label: SampleSizeANOVA.t('siglevel'),
					placeholder: "0.05",
					extraction: "TextAsIs",
					type: "text",
					allow_spaces: true,
					required: true,
					value: "0.05",
					width:"w-50"
				})
			},
			plotopt: {
				el: new labelVar(config, {
					label: SampleSizeANOVA.t('plotopt'),
					style: "mt-5",
					h:5
				})
			},
			plotcurve: {
				el: new checkbox(config, {
					no: 'plotcurve',
					label: SampleSizeANOVA.t('plotcurve'),
					state: "",
					extraction: "TextAsIs"
				})
			},
			curvex: {
				  el: new selectVar(config, {
					no: 'curvex',
					label: SampleSizeANOVA.t('curvex'),
					extraction: "NoPrefix|UseComma",
					options: ["n", "power", "sd", "siglevel"],
					 default: "power",
					width:"w-50"
				})
			},
			curvegroup: {
				  el: new comboBox(config, {
					no: 'curvegroup',
					label: SampleSizeANOVA.t('curvegroup'),
					multiple: true,
					extraction: "NoPrefix|UseComma",
					options: ["none", "n", "power", "sd", "siglevel"],
					default: "none",
					width:"w-50"
				})
			},
			mainTitle: {
                el: new input(config, {
                    no: "mainTitle",
                    label: SampleSizeANOVA.t('mainTitle'),
                    allow_spaces: true,
                    placeholder: "Chart title",
                    extraction: "NoPrefix|UseComma",
					style: "mt-3",
					value: ""
                })
            },
			xlab: {
                el: new input(config, {
                    no: 'xlab',
                    label: SampleSizeANOVA.t('xlab'),
                    allow_spaces: true,
                    placeholder: "X Axis",
                    extraction: "NoPrefix|UseComma",
					value: ""
                })
            },
			ylab: {
                el: new input(config, {
                    no: 'ylab',
                    label: SampleSizeANOVA.t('ylab'),
                    allow_spaces: true,
                    placeholder: "Y Axis",
                    extraction: "NoPrefix|UseComma",
					value: ""
                })
            },
			legends: {
                el: new selectVar(config, {
                    no: 'legends',
                    label: SampleSizeANOVA.t('legends'),
                    multiple: false,
					extraction: "NoPrefix",
					required: false,
                    options: ["right", "left", "top", "bottom", "Do not show"],
                    default: "right",
					width: "w-25",
                })
            },
        };
        const content = {
            items: [objects.howtouse.el.content, objects.numgrps.el.content, objects.n.el.content, objects.grpmeans.el.content, objects.power.el.content, 
					objects.sd.el.content, objects.siglevel.el.content,
					objects.plotopt.el.content, objects.plotcurve.el.content, objects.curvex.el.content, objects.curvegroup.el.content,
					objects.mainTitle.el.content, objects.xlab.el.content, objects.ylab.el.content, objects.legends.el.content
					],
            nav: {
                name: SampleSizeANOVA.t('navigation'),
                icon: "icon-variance",
				datasetRequired: false,
                modal: config.id
            }
        };
        super(config, objects, content);
        
        this.help = {
            title: SampleSizeANOVA.t('help.title'),
            r_help: SampleSizeANOVA.t('help.r_help'), //Fix by Anil //r_help: "help(data,package='utils')",
            body: SampleSizeANOVA.t('help.body')
        }
;
    }


	// Helper: turns a comma-separated text field ("20, 40 ,60") into an
	// R vector literal string "c(20,40,60)". Empty input -> "NA" so the
	// computation knows to solve for that quantity.
	toRVector(rawText) {
		if (rawText === undefined || rawText === null || rawText.toString().trim() === "") {
			return "NA";
		}
		var parts = rawText.toString().split(",")
			.map(function (s) { return s.trim(); })
			.filter(function (s) { return s !== ""; });
		if (parts.length === 0) {
			return "NA";
		}
		if (parts.length === 1) {
			return parts[0];
		}
		return "c(" + parts.join(",") + ")";
	}

	prepareExecution(instance) {
		//following lines will be there
		var res = [];
		var code_vars = {
            dataset: {
                name: $(`#${instance.config.id}`).attr('dataset') ? $(`#${instance.config.id}`).attr('dataset') : getActiveDataset()
            },
            selected: instance.dialog.extractData()
        }

		//convert every vectorizable field (which may now be a comma-separated
		//list) into an R vector literal. Empty fields become NA, signalling
		//which quantity is being solved for. Number of Groups and Group
		//Means are NOT vectorized (see header comment) so they are referenced
		//directly in the RCode template without going through toRVector().
		code_vars.selected.nvec        = this.toRVector(code_vars.selected.n);
		code_vars.selected.powervec    = this.toRVector(code_vars.selected.power);
		code_vars.selected.sdvec       = this.toRVector(code_vars.selected.sd);
		code_vars.selected.siglevelvec = this.toRVector(code_vars.selected.siglevel);

		// plotcurve checkbox -> R logical literal
		code_vars.selected.plotcurve = (code_vars.selected.plotcurve === "1" ||
			code_vars.selected.plotcurve === true ||
			code_vars.selected.plotcurve === "TRUE") ? "TRUE" : "FALSE";

		//final piece of code
            const cmd = instance.dialog.renderR(code_vars);
            res.push({ cmd: cmd, cgid: newCommandGroup(`${instance.config.id}`, `${instance.config.label}`), oriR: instance.config.RCode, code_vars: code_vars })
            return res;		
	}	
		
	
}

module.exports = {
    render: () => new SampleSizeANOVA().render()
}

